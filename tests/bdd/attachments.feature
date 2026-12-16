@regression @attachments
Feature: Local attachments
  @negative @security
  Scenario Outline: Reject <file> without replacing the current document
    Given I am viewing "Tickets"
    When I attach "sample.png" to "Fresh pasta workshop"
    And I offer the file "<file>" to "Fresh pasta workshop"
    Then the warning mentions "<reason>"
    When I reload the trip
    Then "Fresh pasta workshop" shows "sample.png"

    Examples:
      | file          | reason           |
      | truncated PDF | PDF, JPEG or PNG |
      | disguised PNG | PDF, JPEG or PNG |
      | broken JPEG   | unreadable       |
      | WebP document | PDF, JPEG or PNG |
      | oversized PDF | 8 MiB            |

  @negative
  Scenario: Reject a photo one byte beyond the limit
    Given I am viewing "Pictures"
    When I offer the file "oversized PNG" to "A walk along the bay"
    Then the warning mentions "5 MiB"
    And "A walk along the bay" displays the image "Sorrento"

  Scenario: A photo exactly at the limit can be previewed
    Given I am viewing "Pictures"
    When I offer the file "5 MiB PNG" to "A walk along the bay"
    Then "A walk along the bay" displays the image "limit.png"

  Scenario: A booking document exactly at the limit has a local preview
    Given I am viewing "Bookings"
    When I offer the file "8 MiB PDF" to "Lemon Courtyard"
    Then "Lemon Courtyard" has a local PDF preview

  @persistence
  Scenario: Restoring a sample scene persists
    Given I am viewing "Pictures"
    When I attach "bay.webp" to "First glimpse from the boat"
    And I restore the scene for "First glimpse from the boat"
    Then "First glimpse from the boat" displays the image "Positano"
    When I reload the trip
    Then "First glimpse from the boat" displays the image "Positano"
    And no local files remain

  Scenario: Deleting a booking discards its file
    Given I am viewing "Bookings"
    When I attach "sample.jpg" to "Lemon Courtyard"
    And I delete "Lemon Courtyard"
    Then no local files remain
    And "The Blue Oar" shows "Dining"

  @persistence
  Scenario: Renaming a ticket retains its PDF
    Given I am viewing "Tickets"
    When I attach "synthetic-wallet.pdf" to "Fresh pasta workshop"
    And I edit "Fresh pasta workshop"
    And I submit "Pasta class" as the "Title"
    And I reload the trip
    Then "Pasta class" has a local PDF preview
