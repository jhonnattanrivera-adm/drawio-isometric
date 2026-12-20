# draw.io

## Modified fork: isometric view

![Example diagram in isometric view](docs/isometric-view-example.png)

[Try the editor online](https://jhonnattanrivera-adm.github.io/drawio-isometric/src/main/webapp/index.html?offline=1)
(available after enabling GitHub Pages).

This fork adds an Isometric option below Grid in the View menu and in the
Diagram panel's View section. To enable it, open **View** in the top menu and
select **Isometric** below **Grid**. It switches the grid and connector routing
to an isometric presentation without changing the saved
geometry or connector styles. The isometric grid highlights groups of four
by four cells and adds missing cardinal connection points. While creating a
connection in isometric mode, larger markers make the available points easier
to select instead of automatically pinning to the outline. Self-loop connectors
retain their original routing. The mode is a temporary view setting and must be enabled again after
reloading. Grid snapping remains the original rectangular snapping; this is
not a 3D editor.

To publish the editor, enable GitHub Pages in the repository settings and select
**Deploy from a branch**, the **dev** branch, and the **/(root)** folder. The
online link uses offline mode, so external integrations are not available.

To try the web editor locally, run from this directory:

```powershell
python -m http.server 8000 --bind 127.0.0.1 --directory src\main\webapp
```

Open `http://127.0.0.1:8000/?offline=1` in a browser. This fork is a
modification of draw.io and is not endorsed by its owners.

## About

draw.io is a configurable diagramming and whiteboarding application, jointly owned and developed by draw.io Ltd (previously named JGraph) and draw.io AG. We also run a production deployment at https://app.diagrams.net.

## License

The source code in this repository is licensed under the [Apache License 2.0](LICENSE).

The icon sets, stencil libraries, and diagram templates are provided under the following terms:

> The icon sets and stencil libraries included in this software, and any derivatives thereof (including conversions to other formats, traced reproductions, substantially similar visual representations, or AI-generated images created using these icons as reference or training input), may not be used as software assets in, distributed for use with, or incorporated into Atlassian products or products distributed through the Atlassian marketplace or plugin ecosystem, without explicit written permission.
>
> This restriction does not apply to end-user diagram output (such as exported images or documents) created using this software.

Some icons are originally defined by third-party copyright holders; we have verified that all original licenses permit use in this project. Additional third-party JavaScript libraries are included, all with licenses compatible with Apache 2.0 (no GPL or AGPL).

We make no copyright claim on diagrams you create with this software.

## Contributions

We do not accept pull requests. The project is developed entirely by the core team.

## Scope

draw.io is a diagramming and whiteboarding application. It is not an SVG editor. SVG export is intended for embedding in web pages, not for editing in other tools.

Note that draw.io does not support real-time collaborative editing in this version, currently.

For issues or questions about the editor in any draw.io product, the issue tracker and discussions here are a good starting point.

## Running

This repository is a test version of draw.io, for evaluating draw.io and trying it out. A paid production version is available for production deployments.

Options for running the test version:

- Fork this repository and [publish to GitHub Pages](https://help.github.com/categories/github-pages-basics/) for an [editor](https://jgraph.github.io/drawio/src/main/webapp/index.html) without integrations
- Use the [Docker image](https://github.com/jgraph/docker-drawio)

For the desktop app, download [draw.io Desktop](https://get.diagrams.net).

## Supported Browsers

Chrome 123+, Firefox 120+, Safari 17.5+, Opera 109+, Edge 123+, WebView Android 137+, Safari iOS 18.5+.

## Trademark

draw.io is a registered EU trademark (#018062448).

Do not use the draw.io name or logo in ways that suggest affiliation with, endorsement by, or sponsorship by draw.io. Do not use draw.io logos for your own business, product, project, domain, or social media presence. Do not modify the draw.io logos. Use of draw.io trademarks requires prior written permission.