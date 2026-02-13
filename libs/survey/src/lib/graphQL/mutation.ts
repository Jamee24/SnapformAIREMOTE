import { gql } from 'apollo-angular';



export const SAVE_OPENING_SURVERY = `
  mutation($parameter:OpeningSurveyEditUpsertInput!) {
    updateOpeningSurvey(input: $parameter)
  }
`;


export const SAVE_INVENTORY_SURVERY = `
  mutation($parameter:InventorySurveyEditUpsertInput!) {
    updateInventorySurvey(input: $parameter)
  }
`;

export const SAVE_ACCOUTNING_SURVERY = `
  mutation($parameter:AccountingSurveyEditUpsertInput!) {
    updateAccountSurvey(input: $parameter)
  }
`;

export const GUARDIANSHIP_OPENING_SURVEY = `
  mutation($model: GuardianOpeningSurveyEditUpsertInput!) {
    updateGuardianOpeningSurvey(model: $model)
  }
`;