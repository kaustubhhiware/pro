.PHONY: build start test

# Build the site into docs/ (the folder that GitHub Pages serves)
build:
	npm run build

# Build, then serve docs/ on http://localhost:3000
start: build
	python3 -m http.server 3000 --directory docs

test:
	npm test
