from pathlib import Path

import streamlit as st
import streamlit.components.v1 as components

st.set_page_config(
    page_title="图论工坊",
    layout="wide",
    initial_sidebar_state="collapsed",
)

st.markdown(
    """
    <style>
    #MainMenu, header, footer,
    [data-testid="stHeader"], [data-testid="stToolbar"],
    [data-testid="stDecoration"], [data-testid="stStatusWidget"],
    [data-testid="stSidebar"], [data-testid="collapsedControl"] {
        display: none !important;
    }
    [data-testid="stAppViewContainer"] { padding: 0 !important; }
    [data-testid="stAppViewContainer"] > .main { padding: 0 !important; }
    .block-container {
        padding: 0 !important;
        max-width: 100% !important;
    }
    [data-testid="stVerticalBlock"] { gap: 0 !important; }
    [data-testid="stIFrame"], iframe {
        display: block;
        border: none !important;
    }
    iframe[title="streamlit.components.v1.html"] {
        height: 100vh !important;
        width: 100% !important;
    }
    [data-testid="stAppViewContainer"] { height: 100vh; overflow: hidden; }
    </style>
    """,
    unsafe_allow_html=True,
)

html = (Path(__file__).parent / "dist" / "index.html").read_text(encoding="utf-8")
components.html(html, height=920, scrolling=True)
