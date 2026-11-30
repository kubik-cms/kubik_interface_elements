# frozen_string_literal: true

module Kubik
  # Resolves ordered ID lists into admin row payloads for Kubik::OrderedRecordListInput.
  module OrderedRecordListItems
    module_function

    def resolve(model_class, ids, preview: :thumb)
      normalized_ids = normalize_ids(ids)
      return [] if normalized_ids.empty?

      records_by_id = model_class.where(id: normalized_ids).index_by(&:id)
      normalized_ids.filter_map { |id| build_item(records_by_id[id], preview: preview) }
    end

    def build_item(record, preview: :thumb)
      return nil if record.blank?

      pick = record_return_object(record)
      published = pick.dig(:status_info, :published)
      published = record.published? if published.nil? && record.respond_to?(:published?)
      published = true if published.nil?

      {
        id: record.id,
        display_name: pick[:display_name].presence || record.to_s,
        thumb: preview.to_sym == :thumb ? pick[:thumb] : nil,
        additional_info: pick[:additional_info],
        published: published
      }.compact
    end

    def normalize_ids(ids)
      Array(ids).map(&:to_i).reject(&:zero?)
    end

    def record_return_object(record)
      return {} unless record.respond_to?(:return_object)

      record.return_object.deep_symbolize_keys
    rescue StandardError
      {}
    end
  end
end