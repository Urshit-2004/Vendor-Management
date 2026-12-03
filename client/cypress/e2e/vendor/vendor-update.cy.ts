describe('Vendor - Update', () => {
  it('Visits the /vendors page and updates a vendor', () => {
    cy.visit('/');
    cy.get('button').click();
    cy.contains('a', 'Vendors').click();
    cy.wait(1000);

    cy.contains('Test Vendor').click();

    cy.get('input[formcontrolname=name').clear().click({ force: true }).type('Testier Vendor');

    cy.get('button').contains('Save').click();
    cy.wait(1000);

    cy.contains('Testier Vendor');
  });
});
