Rails.application.routes.draw do
  resources :users, only: [:new, :create, :destroy]

  root "puzzles#index"   # главная страница будет пятнашки
  resources :scores, only: [:index, :create]


  get "/current_user", to: "users#current"
end
