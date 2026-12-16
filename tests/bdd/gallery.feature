@regression
Feature: Album scenes and credits
  Background:
    Given I am viewing "Pictures"

  Scenario: Add a scene without uploading a file
    When I start a new photo
    And I submit these details
      | Title        | Evening  |
      | Scene        | Sorrento |
      | Photographer | Ravi     |
    Then "Evening" shows "Sorrento · Ravi · 2027-06-12"
    And "Evening" displays the image "Sorrento"

  Scenario: Change the scene but keep the credit
    When I edit "A walk along the bay"
    And I submit "Positano" as the "Scene"
    Then "A walk along the bay" displays the image "Positano"
    And "A walk along the bay" shows "Nina · 2027-06-14"

  Scenario: Correct an attribution
    When I edit "First glimpse from the boat"
    And I submit "Nina" as the "Photographer"
    Then "First glimpse from the boat" shows "Positano · Nina"

  @negative
  Scenario: A photo requires a caption
    When I edit "A walk along the bay"
    And I submit "" as the "Title"
    Then the "Title" prevents saving
