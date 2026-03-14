from .base import BaseTool


class ThinkTool(BaseTool):
    @property
    def name(self) -> str:
        return "think"

    @property
    def description(self) -> str:
        return (
            "Use this tool to think through a problem step by step before providing "
            "an answer. The thought will not be shown to the user."
        )

    @property
    def input_schema(self) -> dict:
        return {
            "type": "object",
            "properties": {
                "thought": {
                    "type": "string",
                    "description": "Your internal reasoning and thoughts about the problem",
                }
            },
            "required": ["thought"],
        }

    def run(self, thought: str) -> str:
        return thought
