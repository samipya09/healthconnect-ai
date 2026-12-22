// HealthConnect AI
// Accessible mobile navigation

const menuToggle = document.querySelector(
    ".mobile-menu-toggle"
);

const navigation = document.getElementById(
    "primary-navigation"
);

if (menuToggle && navigation) {

    function setMenuState(isOpen) {
        navigation.classList.toggle("is-open", isOpen);

        menuToggle.setAttribute(
            "aria-expanded",
            String(isOpen)
        );

        menuToggle.setAttribute(
            "aria-label",
            isOpen
                ? "Close navigation menu"
                : "Open navigation menu"
        );
    }

    menuToggle.addEventListener("click", () => {
        const isOpen =
            menuToggle.getAttribute("aria-expanded") === "true";

        setMenuState(!isOpen);
    });

    navigation.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            setMenuState(false);
        });
    });

    document.addEventListener("click", event => {
        if (
            !navigation.contains(event.target) &&
            !menuToggle.contains(event.target)
        ) {
            setMenuState(false);
        }
    });

    document.addEventListener("keydown", event => {
        if (
            event.key === "Escape" &&
            menuToggle.getAttribute("aria-expanded") === "true"
        ) {
            setMenuState(false);
            menuToggle.focus();
        }
    });

    const mobileViewport = window.matchMedia(
        "(max-width: 650px)"
    );

    mobileViewport.addEventListener("change", () => {
        setMenuState(false);
    });
}