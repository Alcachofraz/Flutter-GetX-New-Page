import * as vscode from "vscode";
import * as path from "path";
import * as fs from "fs";

function pascalToSnake(s: string): string {
	return s
		.replace(/([a-z])([A-Z])/g, "$1_$2")
		.replace(/([A-Z])([A-Z][a-z])/g, "$1_$2")
		.toLowerCase();
}

function controllerCode(pascalPageName: string): string {
	return `import 'package:get/get.dart';
	
class ${pascalPageName}Controller extends GetxController {
  	// TODO: Add controller logic
}`
}

function pageCode(pascalPageName: string, snakePageName: string): string {
	return `import 'package:flutter/material.dart';
import 'package:get/get.dart';
import 'controllers/${snakePageName}_controller.dart';

class ${pascalPageName}Page extends GetView<${pascalPageName}Controller> {
	const ${pascalPageName}Page({super.key});

  	@override
  	Widget build(BuildContext context) {
    	Get.put(${pascalPageName}Controller());
    	return Container();
  	}
}`
}

export function activate(context: vscode.ExtensionContext) {
	let disposable = vscode.commands.registerCommand(
		"flutterPageScaffolder.createPageFolder",
		async (folderUri: vscode.Uri) => {
			// Ask for the page name
			const pascalCasePageName = await vscode.window.showInputBox({
				prompt: 'Enter the name of the new page, in PascalCase',
				placeHolder: "e.g. home"
			});
			if (!pascalCasePageName) return;
			const snakeCasePageName = pascalToSnake(pascalCasePageName);

			const targetDir = path.join(folderUri.fsPath, snakeCasePageName + "_page");

			// Make base folder
			fs.mkdirSync(targetDir);

			// Make controllers folder
			fs.mkdirSync(path.join(targetDir, "controllers"));

			// Make widgets folder
			fs.mkdirSync(path.join(targetDir, "widgets"));

			// Create page file
			fs.writeFileSync(
				path.join(targetDir, `${snakeCasePageName}_page.dart`),
				pageCode(pascalCasePageName, snakeCasePageName),
			);

			// Create controller file
			fs.writeFileSync(
				path.join(targetDir, "controllers", `${snakeCasePageName}_controller.dart`),
				controllerCode(pascalCasePageName),
			);

			vscode.window.showInformationMessage(
				`GetX Page folder '${pascalCasePageName}' created successfully!`
			);
		}
	);

	context.subscriptions.push(disposable);
}
