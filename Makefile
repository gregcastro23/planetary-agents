# Makefile for Planetary Agents (Next.js + TypeScript + API integration)

# Install dependencies
install:
	yarn install

# Run the development server
serve dev:
	yarn dev

# Build the project
build:
	yarn build

# Start the production server
start:
	yarn start

# Lint the codebase
lint:
	yarn lint

# Type-check the codebase
check types:
	yarn tsc --noEmit

# Run all tests (add more as needed)
test:
	yarn test:planets

# Run the planetary positions test script
planets:
	yarn test:planets

# Run the Alchemize API test for the current moment
alchemize:
	npx ts-node test-alchemize-api.ts

# Run the Core Greg's Energy System notebook (requires jupyter)
core-gregs-energy:
	jupyter nbconvert --to notebook --execute Core_Gregs_Energy_System.ipynb --output Core_Gregs_Energy_System-output.ipynb

# Run unified Chart of the Moment analysis
moment:
	npx ts-node moment-analysis.ts

# Clean Next.js build output
clean:
	rm -rf .next

.PHONY: install dev build start lint check types test planets alchemize moment core-gregs-energy clean 