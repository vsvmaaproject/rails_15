class User < ApplicationRecord
  validates :name, :email, presence: true
  validates :email, uniqueness: true

  has_many :scores
end

class Score < ApplicationRecord
  validates :time_ms, presence: true

  belongs_to :user
end