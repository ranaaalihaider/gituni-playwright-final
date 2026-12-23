class LandingPage {
  constructor(page) {
    this.page = page;
    this.repository = page.locator('#repository');
    this.open = page.locator('xpath=//form[@id="guest-form"]/button');
    this.error = page.getByRole('alert');
    this.card = page.locator('#landing');
  }

  async goto() { await this.page.goto('/'); }

  async explore(repository = '') {
    await this.repository.fill(repository);
    await this.open.click();
  }
}

class ExplorerPage {
  constructor(page) {
    this.heading = page.getByRole('heading', { name: 'Guest explorer' });
    this.selection = page.locator('#selection');
  }
}

class LoginPage {
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Sign in' });
    this.email = page.getByLabel('Email');
    this.password = page.getByLabel('Password');
    this.submit = page.getByRole('button', { name: 'Sign in' });
  }

  async signIn({ email, password }) {
    await this.email.fill(email);
    await this.password.fill(password);
    await Promise.all([
      this.page.waitForURL('**/repositories'),
      this.submit.click()
    ]);
  }
}

class RepositoriesPage {
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Saved repositories' });
    this.metrics = page.getByRole('link', { name: 'View metrics' });
    this.signOut = page.getByRole('button', { name: 'Sign out' });
  }

  async goto() { await this.page.goto('/repositories'); }
}

class MetricsPage {
  constructor(page) {
    this.status = page.getByRole('status');
    this.diagrams = page.getByRole('link', { name: 'Open diagrams' });
  }
}

class DiagramsPage {
  constructor(page) {
    this.heading = page.getByRole('heading', { name: 'Architecture diagram' });
  }
}

module.exports = { LandingPage, ExplorerPage, LoginPage, RepositoriesPage, MetricsPage, DiagramsPage };
