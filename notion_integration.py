"""
Notion API Integration
======================
Connects to your Notion workspace and updates pages with
collapsible (toggle) code blocks.

Setup:
1. Go to https://www.notion.so/my-integrations and create an integration
2. Copy your integration token into .env as NOTION_TOKEN
3. Open the Notion page you want to update
4. Click "..." > "Add connections" > select your integration
5. Copy the page ID from the URL into .env as NOTION_PAGE_ID
6. Run: pip install -r requirements.txt
7. Run: python notion_integration.py
"""

import os
from notion_client import Client
from dotenv import load_dotenv

load_dotenv()


def get_notion_client():
    token = os.getenv("NOTION_TOKEN")
    if not token:
        raise ValueError(
            "NOTION_TOKEN not set. Copy .env.example to .env and add your token."
        )
    return Client(auth=token)


def build_toggle_code_block(title: str, code: str, language: str = "python") -> dict:
    """
    Build a toggle block (collapsible section) that contains a code block inside.

    In Notion this appears as a ▶ triangle you can click to expand/collapse,
    revealing the code inside.

    Args:
        title:    The label shown on the collapsed toggle (e.g. "View Code")
        code:     The code content inside the collapsed section
        language: The programming language for syntax highlighting
    """
    return {
        "object": "block",
        "type": "toggle",
        "toggle": {
            "rich_text": [
                {
                    "type": "text",
                    "text": {"content": title},
                    "annotations": {"bold": True},
                }
            ],
            "children": [
                {
                    "object": "block",
                    "type": "code",
                    "code": {
                        "rich_text": [
                            {
                                "type": "text",
                                "text": {"content": code},
                            }
                        ],
                        "language": language,
                    },
                }
            ],
        },
    }


def append_toggle_code_to_page(
    page_id: str, title: str, code: str, language: str = "python"
):
    """
    Append a collapsible code block to an existing Notion page.

    Args:
        page_id:  The Notion page ID (from the page URL)
        title:    Label shown on the collapsed toggle
        code:     Code to place inside the toggle
        language: Syntax highlighting language (python, javascript, sql, etc.)
    """
    notion = get_notion_client()

    block = build_toggle_code_block(title, code, language)

    response = notion.blocks.children.append(
        block_id=page_id,
        children=[block],
    )

    print(f"Successfully added collapsible code block to page: {page_id}")
    return response


def append_multiple_toggle_code_blocks(page_id: str, blocks: list[dict]):
    """
    Append multiple collapsible code blocks to a Notion page in one call.

    Args:
        page_id: The Notion page ID
        blocks:  List of dicts with keys: title, code, language (optional)

    Example:
        blocks = [
            {"title": "Load Data", "code": "import pandas as pd\\ndf = pd.read_csv('data.csv')", "language": "python"},
            {"title": "Clean Data", "code": "df.dropna(inplace=True)", "language": "python"},
        ]
    """
    notion = get_notion_client()

    children = [
        build_toggle_code_block(
            b["title"], b["code"], b.get("language", "python")
        )
        for b in blocks
    ]

    response = notion.blocks.children.append(
        block_id=page_id,
        children=children,
    )

    print(f"Successfully added {len(blocks)} collapsible code block(s) to page: {page_id}")
    return response


def get_page_info(page_id: str):
    """Fetch basic info about a Notion page to verify connection."""
    notion = get_notion_client()
    page = notion.pages.retrieve(page_id=page_id)
    title_prop = page.get("properties", {}).get("title", {})
    title_parts = title_prop.get("title", [])
    title = "".join(p.get("plain_text", "") for p in title_parts)
    print(f"Connected to page: '{title}' (id: {page_id})")
    return page


# ---------------------------------------------------------------------------
# Example usage — edit the values below then run: python notion_integration.py
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    page_id = os.getenv("NOTION_PAGE_ID")
    if not page_id:
        raise ValueError(
            "NOTION_PAGE_ID not set. Copy .env.example to .env and add your page ID."
        )

    # 1. Verify connection
    get_page_info(page_id)

    # 2. Add a single collapsible code block
    append_toggle_code_to_page(
        page_id=page_id,
        title="View Python Example",
        code=(
            "import pandas as pd\n"
            "\n"
            "df = pd.read_csv('retail_data.csv')\n"
            "print(df.head())\n"
        ),
        language="python",
    )

    # 3. Add multiple collapsible code blocks at once
    append_multiple_toggle_code_blocks(
        page_id=page_id,
        blocks=[
            {
                "title": "EDA — Load & Inspect Data",
                "code": (
                    "import pandas as pd\n"
                    "import matplotlib.pyplot as plt\n"
                    "\n"
                    "df = pd.read_csv('retail_data.csv')\n"
                    "print(df.shape)\n"
                    "print(df.dtypes)\n"
                    "df.describe()\n"
                ),
                "language": "python",
            },
            {
                "title": "RFM Analysis",
                "code": (
                    "from datetime import datetime\n"
                    "\n"
                    "snapshot_date = datetime(2024, 1, 1)\n"
                    "rfm = df.groupby('CustomerID').agg({\n"
                    "    'InvoiceDate': lambda x: (snapshot_date - x.max()).days,\n"
                    "    'InvoiceNo': 'count',\n"
                    "    'TotalPrice': 'sum',\n"
                    "})\n"
                    "rfm.columns = ['Recency', 'Frequency', 'Monetary']\n"
                    "print(rfm.head())\n"
                ),
                "language": "python",
            },
        ],
    )
