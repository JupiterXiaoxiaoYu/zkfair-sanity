import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'topic',
  title: 'Voting Topic',
  type: 'document',
  fields: [
    defineField({
      name: 'topicId',
      title: 'Topic ID',
      type: 'number',
      description: 'Sequential topic ID (must match on-chain ID). Start from 1.',
      validation: (Rule) => Rule.required().positive().integer(),
    }),
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      description: 'The voting question (e.g., "Is Feature X Fair?")',
      validation: (Rule) => Rule.required().max(200),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      description: 'Detailed description providing context',
      rows: 5,
    }),
    defineField({
      name: 'image',
      title: 'Cover Image',
      type: 'image',
      options: {hotspot: true},
      fields: [
        {
          name: 'alt',
          title: 'Alt Text',
          type: 'string',
        },
      ],
    }),
    defineField({
      name: 'duration',
      title: 'Duration (blocks)',
      type: 'number',
      description: 'How many blocks this topic will be active (1 hour ≈ 720 blocks)',
      validation: (Rule) => Rule.required().positive().integer().min(1),
      initialValue: 500,
    }),
    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      description: 'Only "published" topics will be synced to blockchain',
      options: {
        list: [
          {title: 'Draft', value: 'draft'},
          {title: 'Published', value: 'published'},
        ],
      },
      initialValue: 'draft',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'category',
      title: 'Category',
      type: 'string',
      description: 'Topic category for filtering (optional)',
      options: {
        list: [
          {title: 'Technology', value: 'technology'},
          {title: 'Policy', value: 'policy'},
          {title: 'Community', value: 'community'},
          {title: 'Product', value: 'product'},
          {title: 'Other', value: 'other'},
        ],
      },
    }),
    defineField({
      name: 'tags',
      title: 'Tags',
      type: 'array',
      of: [{type: 'string'}],
      description: 'Tags for filtering and search (optional)',
      options: {
        layout: 'tags',
      },
    }),
    defineField({
      name: 'createdAt',
      title: 'Created At',
      type: 'datetime',
      initialValue: () => new Date().toISOString(),
    }),
  ],
  preview: {
    select: {
      title: 'title',
      topicId: 'topicId',
      media: 'image',
      status: 'status',
    },
    prepare(selection) {
      const {title, topicId, media, status} = selection
      return {
        title: `Topic #${topicId}: ${title}`,
        subtitle: `Status: ${status}`,
        media,
      }
    },
  },
})
