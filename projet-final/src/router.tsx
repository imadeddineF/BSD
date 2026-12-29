import { createRootRoute, createRoute, createRouter } from "@tanstack/react-router";
import { BiometricTool } from "./components/shared/biometric-tool";
import { ClassicalTool } from "./components/shared/classical-tool";
import { Layout } from "./components/shared/layout";
import { VigenereTool } from "./components/shared/vigenere-tool";
import { HomePage } from "./pages/home-page";
import { NotFoundPage } from "./pages/not-found-page";
import { RsaHashPage } from "./pages/rsa-hash-page";

const rootRoute = createRootRoute({ component: Layout, notFoundComponent: NotFoundPage });

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomePage,
});

const classicalRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/classiques",
  component: ClassicalTool,
});

const vigenereRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/vigenere",
  component: VigenereTool,
});

const rsaHashRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/rsa-sha256",
  component: RsaHashPage,
});

const biometricRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/biometrie",
  component: BiometricTool,
});

export const router = createRouter({
  routeTree: rootRoute.addChildren([
    homeRoute,
    classicalRoute,
    vigenereRoute,
    rsaHashRoute,
    biometricRoute,
  ]),
  defaultPreload: "intent",
  scrollRestoration: true,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
