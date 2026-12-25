{
  description = "haikubot";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
    flake-utils.url = "github:numtide/flake-utils";
  };

  outputs =
    { nixpkgs, flake-utils, ... }:
    flake-utils.lib.eachDefaultSystem (
      system:
      let
        pkgs = import nixpkgs {
          inherit system;
        };

        dependencies = import ./nix/dependencies.nix {
          inherit pkgs;
        };
      in
      {
        formatter = pkgs.nixfmt;

        packages = {
          default = import ./nix/package.nix {
            inherit pkgs dependencies;
          };
        };

        devShells.default = pkgs.mkShell {
          packages = with pkgs; [
            nodejs_24
            pnpm_10
            python3
          ];
        };
      }
    );
}
