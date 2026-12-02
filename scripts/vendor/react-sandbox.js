// One self-contained ESM bundle of React for the sandboxed playground (no shared chunks, so it can be inlined as a data: URL).
import React from 'react';
import * as client from 'react-dom/client';
import * as runtime from 'react/jsx-runtime';
export default React;
export const {
  Children, Fragment, StrictMode, Suspense, createContext, createElement, cloneElement, forwardRef, isValidElement, lazy, memo, startTransition,
  useCallback, useContext, useDebugValue, useDeferredValue, useEffect, useId, useImperativeHandle, useLayoutEffect, useMemo, useReducer, useRef,
  useState, useSyncExternalStore, useTransition,
} = React;
export const createRoot = client.createRoot;
export const hydrateRoot = client.hydrateRoot;
export const jsx = runtime.jsx;
export const jsxs = runtime.jsxs;
