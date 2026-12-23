# GitUni guest explorer plan

## Application Overview

Local GitUni guest workflow

## Test Scenarios

### 1. Guest explorer

**Seed:** `tests/seed.spec.ts`

#### 1.1. AI01 opens the guest explorer without a repository

**File:** `tests/ai-guest.spec.cjs`

**Steps:**
  1. Leave the repository input empty and click Open explorer.
    - expect: Guest explorer heading is visible.
    - expect: The path is /explore and the selection says No repository selected.
