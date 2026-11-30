# frozen_string_literal: true

require "rails/generators"
require "rails/generators/named_base"

module Kubik
  module InterfaceElements
    module Generators
      class OrderedRecordListGenerator < Rails::Generators::NamedBase
        source_root File.expand_path("templates", __dir__)

        class_option :attribute, type: :string, default: "record_ids",
                                desc: "Array column / attribute name (default: record_ids)"
        class_option :admin_search_route, type: :string, required: true,
                                          desc: "Route helper for wysiwyg_search (e.g. wysiwyg_search_admin_distilleries_path)"

        def show_usage
          say <<~DOC, :green
            Add to Active Admin form:

              f.input :#{options[:attribute]},
                      as: :kubik_ordered_record_list,
                      resource_class: #{class_name},
                      search_url: -> { #{options[:admin_search_route]} },
                      preview: :thumb,
                      dim_unpublished: true

            Ensure #{class_name} includes Kubik::WysiwygPickable (kubik_wysiwyg) and registers wysiwyg_search.
          DOC
        end
      end
    end
  end
end