class ApplicationController < ActionController::Base
  helper_method :current_user

  def current_user
    @current_user ||= User.find_by(id: session[:user_id])
  end

  def require_login
    unless current_user
      render json: { ok: false, error: "not authorized" }, status: :unauthorized
    end
  end
end
