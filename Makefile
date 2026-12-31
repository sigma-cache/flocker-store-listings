.PHONY: install run

define prepare_node
node_ready() { \
  command -v npm >/dev/null 2>&1 && \
    node -e 'process.exit(Number(process.versions.node.split(".")[0]) >= 22 ? 0 : 1)' >/dev/null 2>&1; \
}; \
if ! node_ready && command -v brew >/dev/null 2>&1; then \
  PATH="$$(brew --prefix)/opt/node@24/bin:$$PATH"; \
  export PATH; \
fi;
endef

install:
	@set -eu; \
	$(prepare_node) \
	if ! node_ready; then \
	  if ! command -v brew >/dev/null 2>&1; then \
	    printf '%s\n' 'Homebrew is needed to install Node on this Mac.' >&2; \
	    exit 1; \
	  fi; \
	  brew install node@24; \
	fi; \
	npm ci --no-audit --no-fund --ignore-scripts; \
	npm exec -- playwright install chromium

run:
	@set -eu; \
	$(prepare_node) \
	if ! node_ready; then \
	  printf '%s\n' 'Run make install first to set up Node and the screenshot renderer.' >&2; \
	  exit 1; \
	fi; \
	exec npm start $(if $(filter 1,$(NO_OPEN)),-- --no-open)
