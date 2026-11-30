# frozen_string_literal: true

module Kubik
  class OrderedRecordListInput
    include Formtastic::Inputs::Base

    def to_html
      input_wrapping do
        label_html <<
          template.render(
            partial: "kubik/interface_elements/ordered_record_list/field",
            locals: field_locals
          )
      end
    end

    def wrapper_classes
      super.split.push("kubik-interface-ordered-record-list-field", "stringish").uniq.join(" ")
    end

    private

    def field_locals
      opts = options.except(:as, :label, :required, :hint, :input_html)
      model = resolve_model(opts[:resource_class])
      preview = (opts[:preview] || :thumb).to_sym
      {
        field_name: "#{object_name}[#{method}]",
        field_id: input_html_options[:id],
        items: Kubik::OrderedRecordListItems.resolve(model, input_value, preview: preview),
        search_url: resolve_url(opts[:search_url]),
        preview: preview,
        dim_unpublished: ActiveModel::Type::Boolean.new.cast(opts.fetch(:dim_unpublished, true)),
        placeholder: opts[:placeholder] || "Search #{model.model_name.human.pluralize.downcase}…"
      }
    end

    def input_value
      return [] unless object.respond_to?(method)

      object.public_send(method)
    end

    def resolve_model(klass)
      return klass if klass.is_a?(Class)

      klass.to_s.constantize
    end

    def resolve_url(value)
      return template.instance_exec(&value) if value.respond_to?(:call)
      return value if value.present?

      raise ArgumentError, "ordered_record_list requires :search_url"
    end
  end
end