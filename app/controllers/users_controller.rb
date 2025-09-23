class UsersController < ApplicationController
  def new
    @user = User.new
  end

  def create
    email = params.dig(:user, :email).to_s.strip.downcase
    name  = params.dig(:user, :name).to_s.strip

    if email.blank?
      flash.now[:alert] = "Email не может быть пустым"
      @user = User.new(name: name, email: email)
      render :new and return
    end

    user = User.find_by(email: email)
    if user
      # существующий пользователь -> вход
      session[:user_id] = user.id
      redirect_to root_path, notice: "Вход выполнен как #{user.email}"
    else
      # новый пользователь
      @user = User.new(email: email, name: name.presence)
      if @user.save
        session[:user_id] = @user.id
        redirect_to root_path, notice: "Регистрация и вход выполнены как #{@user.email}"
      else
        flash.now[:alert] = @user.errors.full_messages.join(", ")
        render :new
      end
    end
  end

  def current
    if session[:user_id] && (u = User.find_by(id: session[:user_id]))
      render json: { ok: true, name: (u.name.presence || u.email), email: u.email }
    else
      render json: { ok: false }
    end
  end

  def logout
    reset_session
    redirect_to root_path, notice: "Вы вышли"
  end
end
