// The game calls these hooks when grouping assets, refreshing scenes and returning to the title.
window.woodRunner = (() => {
    const finishes = ['teak', 'maple', 'walnut'];
    let roster = [];

    function image(shortcut, path) {
        const sizes = { low: path, default: path, high: path };
        return { shortcut, webp: sizes, standard: { ...sizes } };
    }

    function register(manifest, characters, clips) {
        roster = characters;
        // Frame ranges in the new 24 fps idle model.
        clips.paintIdle.frames = [0, 96];
        clips.introRun.frames = [97, 126];
        clips.popupIdle.frames = [128, 223];
        const shared = manifest['assets/game-idle'];
        const logo = 'assets/preload/tung-sahur.png';
        manifest['assets/preload'].image['assets/preload/splash.png'] = image('tung-sahur.png', logo);
        shared.image['assets/game-idle/train-start.png'] = image('tung-sahur.png', logo);

        const folder = 'assets/characters-idle';
        const idle = {
            shortcut: 'tung-sahur.fbx',
            default: folder + '/tung-sahur.gb',
        };
        for (const finish of finishes) {
            const name = 'sahur-' + finish;
            shared.image[folder + '/' + name + '.png'] = image(name + '.png', folder + '/' + name + '.webp');
        }

        // Only one gameplay rig ships with this build.
        const rig = 'assets/characters-basic/jake-game.fbx';
        const game = manifest['assets/character-jake-basic'].model[rig];
        for (const { id } of roster) {
            const group = manifest['assets/character-' + id + '-idle'];
            group.image = {};
            // The cache-buster modifies each URL in place, so give each group its own record.
            group.model = { [folder + '/tung-sahur.fbx']: { ...idle } };
            manifest['assets/character-' + id + '-basic'].model = { [rig]: { ...game } };
        }
    }

    function apply({ scenes, maps }) {
        const model = scenes['tung-sahur'];
        if (!model) return;
        maps['train-start'] = maps['tung-sahur'];

        // Share the GPU buffers. Each scene still creates its own skeleton and animation controller.
        const geometry = model.geometries[0];
        const game = scenes['jake-game'];
        if (game) game.geometries[0] = geometry;
        for (const { id, texture, outfits } of roster) {
            scenes[id + '-idle'] = model;
            if (game) scenes[id + '-game'] = game;
            maps[texture] = maps['sahur-teak'];
            outfits.forEach((outfit, index) => {
                maps[outfit.texture] = maps['sahur-' + finishes[index + 1]];
            });
        }
    }

    function pose(hero) {
        // Place the standing pose in front of the train. The bat is part of the skinned mesh.
        hero.sprayCan.scale.set(0);
        hero.model.x = -7.65;
        hero.model.z = 18.35;
        hero.model.ry = 1.07;
    }

    function fitLogo(model) {
        // The train decal cuts off the bottom of a full-bleed texture at V = 0.956.
        const uv = model.view3d.geometry.getBuffer('aUv');
        for (let i = 1; i < uv.data.length; i += 2) {
            uv.data[i] = Math.min(1, uv.data[i] / 0.956);
        }
        uv.update();

        // The train decal's origin is at one end. Scale around the center of the painted area.
        function resize() {
            const aspect = window.innerWidth / window.innerHeight;
            const scale = Math.min(0.74, 1.16 * aspect);
            const portraitOffset = Math.min(1, Math.max(0, (0.65 - aspect) / 0.18));
            model.scale.y = scale;
            model.scale.z = scale;
            model.x = 1.65;
            model.y = 1.1 + 15.9 * (1 - scale) - 0.65 * portraitOffset;
            model.z = -13.7 * (1 - scale) + 0.78 + 1.45 * portraitOffset;
        }

        resize();
        window.addEventListener('resize', resize);
    }

    return { register, apply, pose, fitLogo };
})();
