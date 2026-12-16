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
    html, body, .stApp,
    [data-testid="stAppViewContainer"],
    [data-testid="stMain"],
    [data-testid="stMainBlockContainer"],
    .block-container {
        padding: 0 !important;
        margin: 0 !important;
        max-width: 100% !important;
        height: 100dvh !important;
        min-height: 100dvh !important;
        overflow: hidden !important;
    }
    [data-testid="stVerticalBlock"] { gap: 0 !important; }
    [data-testid="stIFrame"], iframe {
        display: block;
        border: none !important;
        margin: 0 !important;
    }
    [data-testid="stIFrame"] {
        height: 100dvh !important;
        overflow: hidden !important;
    }
    iframe[title="st.iframe"],
    iframe[title="streamlit.components.v1.html"],
    [data-testid="stIFrame"] iframe {
        height: 100dvh !important;
        min-height: 100dvh !important;
        width: 100% !important;
    }
    </style>
    """,
    unsafe_allow_html=True,
)

html = (Path(__file__).parent / "dist" / "index.html").read_text(encoding="utf-8")
components.html(html, height=1000, scrolling=False)
