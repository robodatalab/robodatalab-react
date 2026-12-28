import * as Vitest from "vitest";

import ComponentZoomController from "../../src/view_controllers/component_zoom_controller";

Vitest.describe("ComponentZoomController", () => {
    let distancesScrolled: number[];

    Vitest.beforeEach(() => {
        Vitest.vi.useFakeTimers();
        distancesScrolled = [];
        ComponentZoomController.registerlocateableComponents("story", {
            locationOfRenderedComponent: (componentId) =>
                componentId === "chapter" ? 500 : null,
        });
        ComponentZoomController.registerLocateableText("story", {
            locationOfRenderedText: () => 740,
        });
        ComponentZoomController.registerScrollable("story", {
            locationOnScreen: () => 100,
            scrollBy: (distance) => {
                distancesScrolled.push(distance);
            },
        });
    });

    Vitest.afterEach(() => {
        Vitest.vi.useRealTimers();
        ComponentZoomController.unregisterlocateableComponents("story");
        ComponentZoomController.unregisterLocateableText("story");
        ComponentZoomController.unregisterScrollable("story");
    });

    Vitest.it("scrolls to a component", () => {
        ComponentZoomController.zoomOnCell("chapter");
        Vitest.vi.advanceTimersByTime(5000);

        Vitest.expect(distancesScrolled).toEqual([400]);
    });

    Vitest.it("scrolls to a text inside a component", () => {
        ComponentZoomController.zoomOnText("chapter", 10, 20);
        Vitest.vi.advanceTimersByTime(5000);

        Vitest.expect(distancesScrolled).toEqual([640]);
    });

    Vitest.it("does not scroll to a component that is not drawn", () => {
        ComponentZoomController.zoomOnCell("missing");
        Vitest.vi.advanceTimersByTime(5000);

        Vitest.expect(distancesScrolled).toEqual([]);
    });
});
