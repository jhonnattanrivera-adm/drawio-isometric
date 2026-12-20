/**
 * Reversible isometric presentation for the draw.io editor.
 * The graph model and the original connector styles are not changed.
 */
function registerIsometricView()
{
	App.initPluginCallback();
	Draw.loadPlugin(function(ui)
	{
		var graph = ui.editor.graph;
		var view = graph.view;
		var enabled = false;
		var originalGrid = view.createSvgGrid;
		var originalBackground = view.validateBackgroundStyles;
		var originalEdgeStyle = view.getEdgeStyle;
		var originalConstraints = graph.getAllConnectionConstraints;
		var originalConnectionPoint = graph.getConnectionPoint;
		var connectionHandler = graph.connectionHandler;
		var constraintHandler = connectionHandler.constraintHandler;
		var originalOutlineConnectEvent = connectionHandler.isOutlineConnectEvent;
		var originalConstraintImage = constraintHandler.getImageForConstraint;
		var constraintImage = Graph.createSvgImage(12, 12,
			'<circle cx="6" cy="6" r="4.5" fill="#29b6f2" stroke="#ffffff" stroke-width="2"/>');

		connectionHandler.isOutlineConnectEvent = function(me)
		{
			if (enabled && this.currentState != null &&
				mxUtils.getValue(this.currentState.style, 'outlineConnect', '1') != '2' &&
				!mxEvent.isShiftDown(me.getEvent()) && !mxEvent.isAltDown(me.getEvent()))
			{
				return false;
			}

			return originalOutlineConnectEvent.apply(this, arguments);
		};

		constraintHandler.getImageForConstraint = function()
		{
			return enabled ? constraintImage : originalConstraintImage.apply(this, arguments);
		};

		view.createSvgGrid = function(color, factor, classic, repeat, theme)
		{
			if (!enabled)
			{
				return originalGrid.apply(this, arguments);
			}

			var width = 2 * this.getGridTileSize(factor);
			var height = width / Math.sqrt(3);
			var cssColor = classic ? mxUtils.getLightDarkColor(color) : this.getGridCssColor(color);
			var scheme = 'color-scheme: light dark;';
			var major = [];
			var minor = [];

			if (theme != null)
			{
				var side = (theme == 'dark') ? cssColor.dark : cssColor.light;
				cssColor = {light: side, cssText: side};
				scheme = 'color-scheme: ' + ((theme == 'dark') ? 'dark' : 'light') + ';';
			}
			else if (mxClient.IS_SF)
			{
				scheme = 'color-scheme: ' + (graph.getAdaptiveColors() != 'none' &&
					Editor.isDarkMode() ? 'dark' : 'light') + ';';
			}

			for (var i = 0; i < 4; i++)
			{
				var x = i * width / 4;
				var paths = (i == 0) ? major : minor;
				paths.push('M ' + (x - width) + ' 0 l ' + width + ' ' + height +
					' M ' + x + ' 0 l ' + width + ' ' + height);
				paths.push('M ' + (x - width) + ' ' + height + ' l ' + width + ' ' + (-height) +
					' M ' + x + ' ' + height + ' l ' + width + ' ' + (-height));
			}

			var count = (repeat > 1) ? repeat : 1;
			var stroke = ' fill="none" style="stroke:' + mxUtils.htmlEntities(cssColor.cssText) +
				';" stroke="' + mxUtils.htmlEntities(cssColor.light) + '" stroke-width="1"';

			return '<svg style="' + scheme + '" xmlns="' + mxConstants.NS_SVG + '" width="' +
				(width * count) + '" height="' + (height * count) + '" viewBox="0 0 ' +
				(width * count) + ' ' + (height * count) + '"><defs><pattern id="grid" width="' +
				width + '" height="' + height + '" patternUnits="userSpaceOnUse">' +
				'<path d="' + minor.join(' ') + '"' + stroke + ' opacity="0.2"/>' +
				'<path d="' + major.join(' ') + '"' + stroke + '/>' +
				'</pattern></defs><rect width="100%" height="100%" fill="url(#grid)"/></svg>';
		};

		view.validateBackgroundStyles = function(factor, cx, cy)
		{
			originalBackground.apply(this, arguments);

			if (!enabled || !(graph.isGridEnabled() || graph.gridVisible))
			{
				return;
			}

			factor = (factor != null) ? factor : 1;
			var width = 2 * this.getGridTileSize(factor);
			var height = width / Math.sqrt(3);
			var dx = (cx != null) ? cx - this.translate.x * this.scale : 0;
			var dy = (cy != null) ? cy - this.translate.y * this.scale : 0;
			var x0 = 0;
			var y0 = 0;
			var canvas = this.canvas.ownerSVGElement || this.canvas;
			var background = canvas;

			if (this.backgroundPageShape != null)
			{
				var bounds = this.getBackgroundPageBounds();
				x0 = 1 + bounds.x;
				y0 = 1 + bounds.y;
				background = this.backgroundPageShape.node;
			}

			var x = this.translate.x * this.scale - x0 + dx - dx * factor;
			var y = this.translate.y * this.scale - y0 + dy - dy * factor;
			var sizeSuffix = background.style.backgroundSize.indexOf(',') >= 0 ? ', auto' : '';
			var positionSuffix = background.style.backgroundPosition.indexOf(',') >= 0 ? ', 0px 0px' : '';
			background.style.backgroundSize = width + 'px ' + height + 'px' + sizeSuffix;
			background.style.backgroundPosition = mxUtils.mod(x, width) + 'px ' +
				mxUtils.mod(y, height) + 'px' + positionSuffix;
		};

		view.getEdgeStyle = function(edge, points, source, target)
		{
			var model = graph.getModel();
			var sourceCell = model.getTerminal(edge.cell, true);
			var targetCell = model.getTerminal(edge.cell, false);

			if (enabled && !(sourceCell != null && sourceCell == targetCell))
			{
				return mxEdgeStyle.IsometricConnector;
			}

			return originalEdgeStyle.apply(this, arguments);
		};

		graph.getAllConnectionConstraints = function(terminal, source)
		{
			var constraints = originalConstraints.apply(this, arguments);

			if (!enabled || terminal == null || terminal.cell == null ||
				terminal.shape == null || !this.isCellConnectable(terminal.cell))
			{
				return constraints;
			}

			var result = (constraints != null) ? constraints.slice() : [];
			var directions = [[0.5, 0], [1, 0.5], [0.5, 1], [0, 0.5]];

			for (var i = 0; i < directions.length; i++)
			{
				var direction = directions[i];
				var found = false;

				for (var j = 0; j < result.length; j++)
				{
					var existing = result[j];

					if (existing.point != null && !existing.dx && !existing.dy &&
						Math.abs(existing.point.x - direction[0]) <= 0.1 &&
						Math.abs(existing.point.y - direction[1]) <= 0.1)
					{
						found = true;
						break;
					}
				}

				if (!found)
				{
					result.push(new mxConnectionConstraint(new mxPoint(direction[0], direction[1]), true));
				}
			}

			return result;
		};

		graph.getConnectionPoint = function(vertex, constraint, round)
		{
			var point = (constraint != null) ? constraint.point : null;

			if (enabled && vertex != null && vertex.style != null && point != null &&
				vertex.style[mxConstants.STYLE_SHAPE] == 'isoRectangle' &&
				constraint.perimeter && !constraint.dx && !constraint.dy &&
				((point.x == 0.5 && (point.y == 0 || point.y == 1)) ||
				(point.y == 0.5 && (point.x == 0 || point.x == 1))))
			{
				var bounds = view.getPerimeterBounds(vertex);
				var direction = vertex.style[mxConstants.STYLE_DIRECTION];

				if ((direction == mxConstants.DIRECTION_NORTH ||
					direction == mxConstants.DIRECTION_SOUTH) &&
					mxUtils.getValue(vertex.style, mxConstants.STYLE_ANCHOR_POINT_DIRECTION, 1) == 1)
				{
					bounds.rotate90();
				}

				if (bounds.width > 0 && bounds.height > 0)
				{
					var size = Math.min(bounds.width, bounds.height / Math.tan(Math.PI / 6));
					var x = 0.5 + (point.x - 0.5) * size / bounds.width;
					var y = 0.5 + (point.y - 0.5) * size * Math.tan(Math.PI / 6) / bounds.height;
					constraint = new mxConnectionConstraint(new mxPoint(x, y), false);
				}
			}

			return originalConnectionPoint.call(this, vertex, constraint, round);
		};

		function setIsometric(checked)
		{
			if (enabled != checked)
			{
				enabled = checked;
				graph.refresh();
				ui.fireEvent(new mxEventObject('isometricViewChanged'));
			}
		}

		var action = ui.actions.addAction('isometric', function()
		{
			setIsometric(!enabled);
		});
		action.setToggleAction(true);
		action.setSelectedCallback(function()
		{
			return enabled;
		});

		var viewMenu = ui.menus.get('view');
		var originalViewMenu = viewMenu.funct;
		viewMenu.funct = function(menu, parent)
		{
			var menus = ui.menus;
			var addMenuItem = menus.addMenuItem;
			var added = false;

			menus.addMenuItem = function(popup, key, itemParent)
			{
				var item = addMenuItem.apply(this, arguments);

				if (popup == menu && key == 'grid' && item != null)
				{
					addMenuItem.call(this, popup, 'isometric', itemParent);
					added = true;
				}

				return item;
			};

			try
			{
				originalViewMenu.apply(this, arguments);
			}
			finally
			{
				menus.addMenuItem = addMenuItem;
			}

			if (!added)
			{
				menu.addSeparator(parent);
				menus.addMenuItem(menu, 'isometric', parent);
			}
		};

		var addGridOption = DiagramFormatPanel.prototype.addGridOption;
		DiagramFormatPanel.prototype.addGridOption = function(container)
		{
			var result = addGridOption.apply(this, arguments);

			if (this.editorUi == ui)
			{
				container.appendChild(this.createOption(mxResources.get('isometric'), function()
				{
					return enabled;
				}, setIsometric, {
					install: function(apply)
					{
						this.listener = function()
						{
							apply(enabled);
						};
						ui.addListener('isometricViewChanged', this.listener);
					},
					destroy: function()
					{
						ui.removeListener(this.listener);
					}
				}));
			}

			return result;
		};

		if (ui.format != null)
		{
			ui.format.refresh();
		}
	});
}
