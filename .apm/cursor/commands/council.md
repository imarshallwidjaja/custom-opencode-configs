Load the `council` skill and follow it, with the operator-provided text from runtime arguments as the council directive. Treat that text as ordinary prose, including quotes, line breaks, and flag-like text such as `--group`; nothing is parsed out of it as an option. When the text is empty, use the current operator request as the directive.

If the `council` skill cannot be loaded, read its installed `SKILL.md` manually and say so. If neither is available, say that the skill is missing and launch nobody.

Return the council result the `council` skill defines, a drafted directive when the operator asked for a draft, or the reason no council was convened.
