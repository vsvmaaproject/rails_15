unless User.any?
  user = User.create!(name: 'Kate', email: 'kate@example.com')
  user.scores.create!(time_ms: 360, moves: 24)
  user.save
end
