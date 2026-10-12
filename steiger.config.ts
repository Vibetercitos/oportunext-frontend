import fsd from '@feature-sliced/steiger-plugin'
import { defineConfig } from 'steiger'

// Feature-Sliced Design v2.1 rules (ADR-006), checked in CI.
export default defineConfig([...fsd.configs.recommended])
