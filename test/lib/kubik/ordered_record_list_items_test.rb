# frozen_string_literal: true

require "test_helper"

class Kubik::OrderedRecordListItemsTest < ActiveSupport::TestCase
  class PickableRecord
    include ActiveModel::Model

    attr_accessor :id, :name, :published

    def return_object
      {
        display_name: name,
        thumb: "/thumb/#{id}.jpg",
        status_info: { published: published }
      }
    end
  end

  test "normalize_ids rejects zero and preserves order" do
    assert_equal [3, 1, 2], Kubik::OrderedRecordListItems.normalize_ids([3, 0, "1", 2])
  end

  test "build_item uses return_object" do
    record = PickableRecord.new(id: 7, name: "Seven", published: true)
    item = Kubik::OrderedRecordListItems.build_item(record)
    assert_equal 7, item[:id]
    assert_equal "Seven", item[:display_name]
    assert_equal "/thumb/7.jpg", item[:thumb]
    assert_equal true, item[:published]
  end
end