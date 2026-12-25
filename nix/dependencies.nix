{ pkgs }:

let
  src = pkgs.lib.fileset.toSource {
    root = ../.;
    fileset = pkgs.lib.fileset.unions [
      ../package.json
      ../pnpm-lock.yaml
      ../pnpm-workspace.yaml
    ];
  };

  pnpmDeps = pkgs.fetchPnpmDeps {
    pname = "haikubot";
    version = "1.0.0";

    inherit src;

    pnpm = pkgs.pnpm_10;
    fetcherVersion = 3;
    hash = "sha256-7NXn0zykBcImbRc7SmbxVr9cW7i7jogLD+X512C4NU4=";
  };
in
pkgs.stdenv.mkDerivation {
  pname = "haikubot";
  version = "1.0.0";

  inherit src pnpmDeps;

  nativeBuildInputs =
    (with pkgs; [
      nodejs_24
      pnpm_10
      pnpmConfigHook
      makeWrapper
      python3
    ])
    ++ pkgs.lib.optionals pkgs.stdenv.hostPlatform.isDarwin [
      pkgs.darwin.cctools
    ];

  npm_config_build_from_source = "true";
  npm_config_nodedir = "${pkgs.nodejs_24}";

  buildPhase = ''
    pnpm rebuild better-sqlite3
  '';

  installPhase = ''
    mkdir -p "$out"
    cp -r node_modules "$out/"
  '';
}
