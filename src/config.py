"""
Configuration module for Resulam Royalties Dashboard
"""
from pathlib import Path
from datetime import datetime

# Date configuration
CURRENT_YEAR = datetime.now().year
LAST_YEAR = CURRENT_YEAR - 1

# Revenue configuration
NET_REVENUE_PERCENTAGE = .8  # 80% of royalties go to net revenue (after platform/fees)

# Project paths
PROJECT_ROOT = Path(__file__).parent.parent
DATA_DIR = PROJECT_ROOT / "data"

# Data file paths - Support both local development and S3-based deployment
import os
_USE_S3 = os.getenv('USE_S3_DATA', 'false').lower() == 'true'

# Local paths (always available for fallback/development)
MAIN_DIR = "G:\\My Drive\\Mb\u00fa'\u014bw\u0251\u0300'n\u00ec\\RoyaltiesResulam"
LOCAL_BOOKS_DATABASE_PATH = Path(MAIN_DIR) / "Resulam_books_database_Amazon_base_de_donnee_livres.csv"
LOCAL_ROYALTIES_HISTORY_PATH = Path(MAIN_DIR) / f"KDP_OrdersResulamBookSales2015_{CURRENT_YEAR}RoyaltiesReportsHistory.xlsx"
LOCAL_RESOURCES_DATABASE_PATH = Path(MAIN_DIR) / "Resulam_resources_database.csv"

# EC2 paths - data downloaded from S3
DATA_DIR_LOCAL = PROJECT_ROOT / "data"
EC2_BOOKS_DATABASE_PATH = DATA_DIR_LOCAL / "Resulam_books_database_Amazon_base_de_donnee_livres.csv"
EC2_ROYALTIES_HISTORY_PATH = DATA_DIR_LOCAL / f"KDP_OrdersResulamBookSales2015_{CURRENT_YEAR}RoyaltiesReportsHistory.xlsx"
EC2_ROYALTIES_HISTORY_PATH_FALLBACK = DATA_DIR_LOCAL / f"KDP_OrdersResulamBookSales2015_{LAST_YEAR}RoyaltiesReportsHistory.xlsx"
EC2_RESOURCES_DATABASE_PATH = DATA_DIR_LOCAL / "Resulam_resources_database.csv"

# Determine which paths to use - prioritize S3-downloaded files, fallback to local
def get_data_paths():
    """Resolve data paths based on environment and file availability."""
    def _best_royalties(primary, fallback):
        if primary.exists():
            return primary
        if fallback.exists():
            print(f"WARNING: {primary.name} not found, using {fallback.name}")
            return fallback
        return primary
    if _USE_S3:
        return EC2_BOOKS_DATABASE_PATH, _best_royalties(EC2_ROYALTIES_HISTORY_PATH, EC2_ROYALTIES_HISTORY_PATH_FALLBACK)
    else:
        local_fallback = Path(MAIN_DIR) / f"KDP_OrdersResulamBookSales2015_{LAST_YEAR}RoyaltiesReportsHistory.xlsx"
        if LOCAL_BOOKS_DATABASE_PATH.exists():
            return LOCAL_BOOKS_DATABASE_PATH, _best_royalties(LOCAL_ROYALTIES_HISTORY_PATH, local_fallback)
        if EC2_BOOKS_DATABASE_PATH.exists():
            return EC2_BOOKS_DATABASE_PATH, _best_royalties(EC2_ROYALTIES_HISTORY_PATH, EC2_ROYALTIES_HISTORY_PATH_FALLBACK)
        return LOCAL_BOOKS_DATABASE_PATH, LOCAL_ROYALTIES_HISTORY_PATH

def _get_resource_database_path(books_database_path):
    """Resolve the shared resources database from the same source as books."""
    if _USE_S3:
        return EC2_RESOURCES_DATABASE_PATH
    if books_database_path == LOCAL_BOOKS_DATABASE_PATH and LOCAL_RESOURCES_DATABASE_PATH.exists():
        return LOCAL_RESOURCES_DATABASE_PATH
    return EC2_RESOURCES_DATABASE_PATH

BOOKS_DATABASE_PATH, ROYALTIES_HISTORY_PATH = get_data_paths()
RESOURCES_DATABASE_PATH = _get_resource_database_path(BOOKS_DATABASE_PATH)

# Author name normalization mapping
AUTHOR_NORMALIZATION = {
    "Rodrigue": "Shck Tchamna",
    "Shck Shck": "Shck Tchamna",
    "Shck Shck Tchamna": "Shck Tchamna",
    "Rodrigue Tchamna": "Shck Tchamna",
    "Shck Ca᷅mnà'": "Shck Tchamna",
    "Shck Cǎmnà'": "Shck Tchamna",
    "Shck CCa᷅mnà'": "Shck Tchamna",
    "Zachée Denis BITJAA  KODY": "Zachée Denis BITJAA KODY",
    "Zachee Bitjaa Kody": "Zachée Denis BITJAA KODY",
    "Pr Zachée Denis BITJAA KODY": "Zachée Denis BITJAA KODY",
    'Resulam Resulam': "Resulam",
    "Jean rene Djobia": "Tanyi Djobia René",
    "Jean René Djobia": "Tanyi Djobia René",
    "Tanyi Djobia Rene": "Tanyi Djobia René",
    'Tchamna': "Shck Tchamna",
    "Mə̂fo Gòmlù' Gòmlù' Motoum": "Mə̂fo Gòmlù' Motoum",
    "Mə̂fo Gòmlù' Motoum": "Mə̂fo Gòmlù' Motoum",  # straight apostrophe
    "Mə̂fo Gòmlù’ Motoum": "Mə̂fo Gòmlù' Motoum",  # right single quotation mark -> straight apostrophe
    "Pascaline Motoum": "Mə̂fo Gòmlù' Motoum",
    'SHCK Tchamna': "Shck Tchamna",
    "Claude Lionel Mvondo": "Claude Lionel Mvondo Edzoa",
    " Claude Lionel Mvondo Edzoa": "Claude Lionel Mvondo Edzoa",
    "Claude Mvondo Edzoa": "Claude Lionel Mvondo Edzoa",
    "IMELE TSAFACK": "Imele Tsafack",
    "Tsafack Imele": "Imele Tsafack",
    "Joseph Oyange Wajuanga": "Joseph Oyange",
    "Josephine Ndonke": "Joséphine Ndonke",
    "Joséphine Ndonke": "Joséphine Ndonke",
    "Iyo Ngobo Ekwalla": "Ngobo Ekwala",
    "Oliver Germain Tafouemewe": "Olivier Tafouemewe",
    "Gabriel Deeh Segallo": "Deeh Segallo",
    "Deeh Segallo": "Deeh Segallo",
    "Ngo Bibouth": "Martine Rosette Ngo Bibuth",
    "Martine Rosette Ngo Bibuth": "Martine Rosette Ngo Bibuth",
}

# Resulam confirmed that these credits are translation work, without author royalties.
ROYALTY_EXCLUDED_TRANSLATORS = frozenset({
    "Charles Palan",
    "Sylvanus Mwamba Bulobo",
    "Jelium Kamphandira",
    "Isaa Adari",
    "Thiouba Tall",
})

# Edition credits confirmed during the catalog review.
ROYALTY_AUTHORS_BY_EDITION = {
    "9798251758016": "Shck Tchamna, Mə̂fo Gòmlù' Motoum",
    "9798483175674": "Shck Tchamna, Shck Deukam",
    "B0865QYPPZ": "Shck Tchamna, Shck Deukam",
    "9781511920407": "Shck Tchamna, Shck Deukam",
    "B09691SZ4X": "Shck Tchamna, Deeh Segallo",
}

# Title normalization mapping
TITLE_NORMALIZATION = {
    "Conversation de base": "Conversations de base",
    "Guide de conversation trilingue français-anglais-yemba": 
        "Guide de conversation trilingue français-anglais-yemba: French-Yemba-English Phrasebook"
}

# Book nickname mapping for visualization - HARDCODED for stability
# Import the complete hardcoded mapping
from src.hardcoded_nicknames import HARDCODED_TITLE_NICKNAMES

BOOK_NICKNAME_MAPPING = HARDCODED_TITLE_NICKNAMES

# Exchange rates (to USD) - HARDCODED FALLBACK
EXCHANGE_RATES_HARDCODED = {
    'EUR': 1.1,    # 1 Euro = 1.1 USD
    'JPY': 0.0073, # 1 Japanese Yen = 0.0073 USD
    'USD': 1.0,    # 1 USD = 1.0 USD
    "CAD": 0.8,    # 1 Canadian Dollar = 0.8 USD
    'GBP': 1.3,    # 1 British Pound = 1.3 USD
    "BRL": 0.2,    # 1 Brazilian Real = 0.2 USD
    "AUD": 0.7,    # 1 Australian Dollar = 0.7 USD
    "PLN": 0.25,   # 1 Polish Zloty = 0.25 USD
    "SEK": 0.1,    # 1 Swedish Krona = 0.1 USD
    "INR": 0.0126  # 1 Indian Rupee = 0.0126 USD
}

# Exchange rates configuration
USE_LIVE_RATES = True  # Set to True to fetch live rates from API
EXCHANGE_RATES = EXCHANGE_RATES_HARDCODED  # Default to hardcoded rates

# Marketplace to country mapping
MARKETPLACE_COUNTRY_MAPPING = {
    "Amazon.ca": "Canada",
    "Amazon.co.jp": "Japan",
    "Amazon.co.uk": "United Kingdom",
    "Amazon.com": "United States",
    "Amazon.com.au": "Australia",
    "Amazon.com.br": "Brazil",
    "Amazon.de": "Germany",
    "Amazon.es": "Spain",
    "Amazon.fr": "France",
    "Amazon.in": "India",
    "Amazon.it": "Italy",
    "Amazon.nl": "Netherlands",
    "Amazon.pl": "Poland",
    "Amazon.se": "Sweden",
    "CreateSpace DE": "Germany",
    "CreateSpace UK": "United Kingdom",
    "CreateSpace US": "United States"
}

# Dashboard configuration
DASHBOARD_CONFIG = {
    'title': 'Resulam Royalties Dashboard',
    'debug': True,
    'host': '0.0.0.0',
    'port': 8050,
    'adjusted_amount': 5.0,  # USD adjustment for royalties < 100
    'conversion_rate_xaf': 500  # USD to XAF conversion rate
}

# Languages that match any specific language filter (multi-language / universal content)
UNIVERSAL_LANGUAGE_VALUES = frozenset({"Polyglot", "All"})

# Non-book resource categories surfaced on the purchase tab when a language is filtered
LANGUAGE_FILTERED_RESOURCE_CATEGORIES = frozenset({"Applications & Resources"})

# Extra name/title patterns for language-specific apps (safety net if language column is blank)
LANGUAGE_RESOURCE_NAME_ALIASES = {
    "Nufi": (
        "nufi",
        "feefe",
        "fe'efe",
        "dictionnaire nufi",
        "nufi dictionary",
        "nufi conjug",
    ),
}

# Visualization settings
VIZ_CONFIG = {
    'template': 'plotly_white',
    'color_scheme': 'plotly',
    'excluded_languages': ['Bamileke', 'Africa']
}
