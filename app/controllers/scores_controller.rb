class ScoresController < ApplicationController
  skip_before_action :verify_authenticity_token, only: [:create]

  def index
    @scores = Score
                .joins(:user) # Score belongs_to :user
                .order(:time_ms) # меньшее время лучше
                .limit(10)

    render json: @scores.as_json(
      only: [:time_ms, :moves],
      include: { user: { only: :name } }
    )
  end


  def create
    @score = current_user.scores.build(score_params)
    if @score.save
      render json: @score, status: :created
    else
      render json: @score.errors, status: :unprocessable_entity
    end
  end

  private

  def score_params
    params.require(:score).permit(:time_ms, :moves)
  end
end
