//go:build mage

package main

import (
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"sort"
	"strings"
)

const (
	mcpBinary       = "cafe24-mcp"
	mcpPackage      = "./cmd/cafe24-mcp"
	settingPackage  = "./cmd/cafe24-setting"
	connectionTest  = "./test/connection"
	mcpTest         = "./test/mcp_connection"
	goFormatCommand = "gofmt"
)

var (
	Default      = Lint
	gofmtTargets = []string{
		"cmd",
		"internal",
		"magefile.go",
	}
)

func Fmt() error {
	files, err := goFiles()
	if err != nil {
		return err
	}
	if len(files) == 0 {
		return nil
	}

	args := append([]string{"-w"}, files...)
	return run(goFormatCommand, args...)
}

func FmtCheck() error {
	files, err := goFiles()
	if err != nil {
		return err
	}
	if len(files) == 0 {
		return nil
	}

	cmd := exec.Command(goFormatCommand, append([]string{"-l"}, files...)...)
	output, err := cmd.Output()
	if err != nil {
		return err
	}
	if formatted := strings.TrimSpace(string(output)); formatted != "" {
		return fmt.Errorf("gofmt check failed:\n%s", formatted)
	}
	return nil
}

func Vet() error {
	return run("go", "vet", "./...")
}

func Lint() error {
	if err := FmtCheck(); err != nil {
		return err
	}
	return Vet()
}

func Build() error {
	return run("go", "build", "-o", binaryPath(), mcpPackage)
}

func Test() error {
	if err := run("go", "test", "./..."); err != nil {
		return err
	}
	if err := ConnectionTest(); err != nil {
		return err
	}
	return MCPTest()
}

func ConnectionTest() error {
	return runWithStdio("go", "run", connectionTest)
}

func MCPTest() error {
	return runWithStdio("go", "run", mcpTest)
}

func Run() error {
	return runWithStdio("go", "run", mcpPackage)
}

func Setting() error {
	return runWithStdio("go", "run", settingPackage)
}

func Clean() error {
	if err := run("go", "clean"); err != nil {
		return err
	}
	for _, binary := range []string{mcpBinary, mcpBinary + ".exe"} {
		if err := os.Remove(binary); err != nil && !os.IsNotExist(err) {
			return err
		}
	}
	return nil
}

func binaryPath() string {
	if runtime.GOOS == "windows" {
		return mcpBinary + ".exe"
	}
	return mcpBinary
}

func goFiles() ([]string, error) {
	var files []string
	for _, target := range gofmtTargets {
		info, err := os.Stat(target)
		if err != nil {
			return nil, err
		}

		if !info.IsDir() {
			if filepath.Ext(target) == ".go" {
				files = append(files, target)
			}
			continue
		}

		err = filepath.WalkDir(target, func(path string, entry os.DirEntry, walkErr error) error {
			if walkErr != nil {
				return walkErr
			}
			if !entry.IsDir() && filepath.Ext(path) == ".go" {
				files = append(files, path)
			}
			return nil
		})
		if err != nil {
			return nil, fmt.Errorf("find Go files in %s: %w", target, err)
		}
	}

	sort.Strings(files)
	return files, nil
}

func run(name string, args ...string) error {
	cmd := exec.Command(name, args...)
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr
	return cmd.Run()
}

func runWithStdio(name string, args ...string) error {
	cmd := exec.Command(name, args...)
	cmd.Stdin = os.Stdin
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr
	return cmd.Run()
}
