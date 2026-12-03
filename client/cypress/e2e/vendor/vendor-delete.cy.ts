describe('Vendor - Delete', () => {
  it('Visits the /vendors page and deletes a vendor', () => {
    cy.visit('/');
    cy.get('button').click();
    cy.contains('a', 'Vendors').click();
    cy.wait(1000);

    cy.contains('Testier Vendor').click();

    cy.get('button').contains('Delete').click();

    cy.wait(1000);

    cy.contains('Testier Vendor').should('not.exist');
  });
});
