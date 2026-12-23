# Vahan Souq — Monorepo Task Runner (Baseline Stub)
# NOTE: App toolchains (uv, pnpm) are not initialized yet; wire commands once functionality is confirmed.

.PHONY: help check-structure

help:
	@echo "Vahan Souq Makefile (pre-implementation baseline)"
	@echo "  make check-structure   Verify required top-level frozen directories exist"

check-structure:
	@for dir in apps/api apps/web packages database infrastructure docs skills .agents .github; do \
		test -d "$$dir" || (echo "Missing required directory: $$dir" && exit 1); \
	done
	@echo "Frozen monorepo structure OK."
