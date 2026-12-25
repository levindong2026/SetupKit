export {
  DEFAULT_KIT_STATE,
  DEFAULT_MANAGER_FOR_PLATFORM,
  type DecodeKitResult,
  decodeKitFromSearchParams,
  dedupeIds,
  encodeKitToUrl,
  isValidManagerForPlatform,
  type KitState,
  normalizeManager,
  PLATFORM_TO_MANAGERS,
} from "./codec";
export {
  detectImportFormat,
  type ImportFormat,
  type ImportMatch,
  type ImportResult,
  importKitFromText,
} from "./importers";
