import asyncio
from contextlib import AsyncExitStack
from typing import Any

import anthropic
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

from .tools.base import BaseTool


class Agent:
    def __init__(
        self,
        name: str,
        system: str,
        tools: list[BaseTool] | None = None,
        mcp_servers: list[dict] | None = None,
    ):
        self.name = name
        self.system = system
        self.local_tools = tools or []
        self.mcp_server_configs = mcp_servers or []
        self.client = anthropic.Anthropic()

    def run(self, prompt: str) -> str:
        return asyncio.run(self._run_async(prompt))

    async def _run_async(self, prompt: str) -> str:
        async with AsyncExitStack() as stack:
            all_tools, mcp_tool_map = await self._setup_tools(stack)

            messages = [{"role": "user", "content": prompt}]

            while True:
                response = self.client.messages.create(
                    model="claude-opus-4-6",
                    max_tokens=4096,
                    system=self.system,
                    tools=all_tools,
                    messages=messages,
                )

                if response.stop_reason == "end_turn":
                    return next(
                        (b.text for b in response.content if b.type == "text"), ""
                    )

                if response.stop_reason != "tool_use":
                    break

                messages.append({"role": "assistant", "content": response.content})
                tool_results = await self._execute_tools(
                    response.content, mcp_tool_map
                )
                messages.append({"role": "user", "content": tool_results})

        return ""

    async def _setup_tools(
        self, stack: AsyncExitStack
    ) -> tuple[list[dict], dict[str, ClientSession]]:
        all_tools = [tool.to_anthropic_format() for tool in self.local_tools]
        mcp_tool_map: dict[str, ClientSession] = {}

        for config in self.mcp_server_configs:
            if config.get("type") != "stdio":
                continue

            params = StdioServerParameters(
                command=config["command"],
                args=config.get("args", []),
                env=config.get("env"),
            )
            read, write = await stack.enter_async_context(stdio_client(params))
            session = await stack.enter_async_context(ClientSession(read, write))
            await session.initialize()

            tools_result = await session.list_tools()
            for tool in tools_result.tools:
                all_tools.append(
                    {
                        "name": tool.name,
                        "description": tool.description or "",
                        "input_schema": tool.inputSchema,
                    }
                )
                mcp_tool_map[tool.name] = session

        return all_tools, mcp_tool_map

    async def _execute_tools(
        self, content: list[Any], mcp_tool_map: dict[str, ClientSession]
    ) -> list[dict]:
        tool_results = []

        for block in content:
            if block.type != "tool_use":
                continue

            tool_name = block.name
            tool_input = block.input

            local_tool = next(
                (t for t in self.local_tools if t.name == tool_name), None
            )

            if local_tool is not None:
                result = local_tool.run(**tool_input)
                tool_results.append(
                    {
                        "type": "tool_result",
                        "tool_use_id": block.id,
                        "content": str(result),
                    }
                )
            elif tool_name in mcp_tool_map:
                session = mcp_tool_map[tool_name]
                mcp_result = await session.call_tool(tool_name, tool_input)
                content_text = "".join(
                    c.text for c in mcp_result.content if hasattr(c, "text")
                )
                tool_results.append(
                    {
                        "type": "tool_result",
                        "tool_use_id": block.id,
                        "content": content_text,
                    }
                )

        return tool_results
