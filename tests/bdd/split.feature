@regression @financial
Feature: Share expenses equally
  Background:
    Given I am viewing "Split It"

  @smoke
  Scenario Outline: Allocate <amount> in traveler order without losing cents
    When I start a new expense
    And I submit these details
      | Title   | Ferry    |
      | Paid by | <payer>  |
      | Amount  | <amount> |
    Then "Ferry" shows "<payer> paid €<total>"
    And "Ferry" shows "Bia · €<bia>"
    And "Ferry" shows "Ravi · €<ravi>"
    And "Ferry" shows "Nina · €<nina>"

    Examples:
      | amount | payer | total      | bia       | ravi      | nina      |
      | 0.01   | Nina  | 0.01       | 0.01      | 0.00      | 0.00      |
      | 0.02   | Bia   | 0.02       | 0.01      | 0.01      | 0.00      |
      | 9.99   | Ravi  | 9.99       | 3.33      | 3.33      | 3.33      |
      | 10.01  | Nina  | 10.01      | 3.34      | 3.34      | 3.33      |
      | 100000 | Ravi  | 100,000.00 | 33,333.34 | 33,333.33 | 33,333.33 |

  Scenario: Changing the dinner payer transfers the credit
    When I edit "Harbor dinner"
    And I submit "Bia" as the "Paid by"
    Then the summary reads "Bia gets €37.00 · Ravi owes €36.50 · Nina owes €0.50"

  Scenario: Removing the taxi leaves only dinner debts
    When I delete "Airport taxi"
    Then the summary reads "Bia owes €24.50 · Ravi gets €49.00 · Nina owes €24.50"

  Scenario: A one cent fare changes net balances including the payer
    When I edit "Airport taxi"
    And I submit "0.01" as the "Amount"
    Then the summary reads "Bia owes €24.51 · Ravi gets €49.00 · Nina owes €24.49"

  @negative
  Scenario: A shared bill cannot be rounded from half a cent
    When I edit "Harbor dinner"
    And I submit "0.005" as the "Amount"
    Then the "Amount" prevents saving
