
function Header({ children }) {
    return (
        <div className="header_home">
            <h4>Il Frigorifero Digitale</h4>
            <div className="header_azioni">
                {children}
            </div>
        </div>
    );
}

export default Header;
