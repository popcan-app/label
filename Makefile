BUN     ?= bun
GO      ?= go
FORMULA ?= ../formula

.PHONY: check web formula fmt lint typecheck test storybook build-storybook

check: web formula

node_modules: package.json bun.lock packages/*/package.json apps/*/package.json
	$(BUN) install --frozen-lockfile && touch node_modules

web: node_modules
	$(BUN) run check

formula:
	$(GO) run -C $(FORMULA) ./cmd/formula check "$(CURDIR)"

fmt: node_modules
	$(BUN) run fmt

lint: node_modules
	$(BUN) run lint

typecheck: node_modules
	$(BUN) run typecheck

test: node_modules
	$(BUN) test

storybook: node_modules
	$(BUN) run storybook

build-storybook: node_modules
	$(BUN) run build-storybook
