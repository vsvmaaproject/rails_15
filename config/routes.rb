Rails.application.routes.draw do
  resources :users, only: [:new, :create, :destroy]

  root "puzzles#index"   # главная страница будет пятнашки
  resources :scores, only: [:index, :create]


  get "/logout", to: "users#logout", as: :logout

  get "/current_user", to: "users#current"
end
