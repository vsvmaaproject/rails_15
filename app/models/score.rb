class Score < ApplicationRecord
  validates :time_ms, presence: true

  belongs_to :user
end
