import { useEffect } from "react";
import { useProjectStore } from "../store/projectStore";

export const useFiltersUrlSync = (): void => {
  const filters = useProjectStore((state) => state.filters);
  const hydrateFiltersFromUrl = useProjectStore((state) => state.hydrateFiltersFromUrl);
  const syncFiltersToUrl = useProjectStore((state) => state.syncFiltersToUrl);
  const registerUrlListener = useProjectStore((state) => state.registerUrlListener);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    hydrateFiltersFromUrl(window.location.search);
    const unregister = registerUrlListener();
    return unregister;
  }, [hydrateFiltersFromUrl, registerUrlListener]);

  useEffect(() => {
    syncFiltersToUrl("push");
  }, [filters, syncFiltersToUrl]);
};

export default useFiltersUrlSync;
