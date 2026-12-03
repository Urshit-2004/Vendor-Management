describe('Purchase Order - View Purchase Order', () => {
  it('Visits the /viewer page and finds a purchase order', () => {
    cy.visit('/');
    cy.get('button').click();
    cy.contains('a', 'Viewer').click();
    cy.wait(1000);

    cy.get('mat-select').first().click().get('mat-option').contains('Patel').click();

    cy.get('mat-select[formControlName=purchaseOrder]').click().get('mat-option').last().click();

    cy.contains('P-02');
  });
});
