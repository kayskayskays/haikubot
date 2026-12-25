{ pkgs, dependencies }:

pkgs.stdenv.mkDerivation {
  pname = "haikubot";
  version = "1.0.0";
  src = "../.";

  nativeBuildInputs = with pkgs; [
    nodejs_24
    pnpm_10
    makeWrapper
  ];

  buildPhase = ''
    ln -s ${dependencies}/node_modules node_modules

    pnpm build
  '';

  installPhase = ''
    mkdir -p "$out/lib/haikubot" "$out/bin"

    cp -r dist node_modules package.json "$out/lib/haikubot/"

    ln -s ${dependencies}/node_modules "$out/lib/haikubot/node_modules"

    makeWrapper ${pkgs.nodejs_24}/bin/node "$out/bin/haikubot" \
      --add-flags "$out/lib/haikubot/dist/index.js"

    makeWrapper ${pkgs.nodejs_24}/bin/node "$out/bin/haikubot-deploy" \
      --add-flags "$out/lib/haikubot/dist/util/deploy-commands.js"
  '';

  meta.mainProgram = "haikubot";
}
