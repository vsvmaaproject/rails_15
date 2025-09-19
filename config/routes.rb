Rails.application.routes.draw do
  root "puzzles#index"

  resources :users, only: [:new, :create]
end
