class UsersScores < ActiveRecord::Migration[8.0]
  def change
    create_table :scores do |t|
      t.references :user, null: false, foreign_key: true
      t.integer :time_ms, null: false
      t.integer :moves

      t.timestamps
    end
  end
end
