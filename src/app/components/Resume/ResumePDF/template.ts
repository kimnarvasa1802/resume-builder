import { createContext, useContext } from "react";

/** "classic": no color, centered name, underlined headings. "modern": the original OpenResume look */
export const ClassicTemplateContext = createContext(false);
export const useIsClassicTemplate = () => useContext(ClassicTemplateContext);
