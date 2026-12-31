"""Build the portfolio's four-branch project index from its reviewed source data."""
import json
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
START = "<!-- SYSTEM MAP START -->"
END = "<!-- SYSTEM MAP END -->"


def render(data):
    branches = []
    for branch in data["branches"]:
        items = []
        for project in branch["projects"]:
            repo = escape(project["repo"], quote=True)
            dialog = escape(project["case_study"], quote=True)
            name = escape(project["name"])
            items.append(f'''<li><a href="https://github.com/araxis07/{repo}" data-case-study-open="{dialog}" data-landmark="{escape(project["landmark"])}" aria-haspopup="dialog">
              <strong>{name}</strong><span>{escape(project["description"])}</span><small>{escape(project["stack"])}</small>
            </a></li>''')
        branches.append(f'''<div class="map-branch"><h4>{escape(branch["label"].title())}</h4>
          <ul>{''.join(items)}</ul></div>''')
    project_count = sum(len(branch["projects"]) for branch in data["branches"])
    return f'''{START}
        <details id="system-map" class="system-map-panel">
          <summary><span>Project atlas</span><small>{len(branches)} branches · {project_count} projects</small></summary>
          <div class="map-body"><div class="map-tree">{''.join(branches)}</div></div>
        </details>
        {END}'''


if __name__ == "__main__":
    page = ROOT / "index.html"
    content = page.read_text()
    before, marked = content.split(START)
    _, after = marked.split(END)
    data = json.loads((ROOT / "data/system-map.json").read_text())
    page.write_text(before + render(data) + after)
