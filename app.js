// Initialize CodeMirror
const editor = CodeMirror(document.getElementById('editor-wrapper'), {
    value: "// Welcome to CodeWave\n// Use your hands to code!\n\nfunction main() {\n    // Waiting for gesture...\n}",
    mode: "javascript",
    theme: "dracula",
    lineNumbers: true,
    autoCloseBrackets: true,
    fontSize: 16
});

// UI Actions
document.getElementById('clear-btn').addEventListener('click', () => {
    editor.setValue('');
});

document.getElementById('run-btn').addEventListener('click', () => {
    const code = editor.getValue();
    const consoleOutput = document.getElementById('console-output');

    consoleOutput.innerHTML = '';

    try {
        // Capture console.log
        const originalLog = console.log;
        console.log = function (...args) {
            args.forEach(arg => {
                const line = document.createElement('div');
                line.textContent = '> ' + (typeof arg === 'object' ? JSON.stringify(arg) : arg);
                consoleOutput.appendChild(line);
            });
            originalLog.apply(console, args);
        };

        // Run safe(ish) eval
        // Note: eval is dangerous in prod, but fine for a local prototype
        eval(code);

        // Restore console
        console.log = originalLog;

        const successLine = document.createElement('div');
        successLine.style.color = '#a6e3a1';
        successLine.textContent = '✔ Execution Complete';
        consoleOutput.appendChild(successLine);

    } catch (e) {
        const errLine = document.createElement('div');
        errLine.style.color = '#f38ba8';
        errLine.textContent = '✖ Error: ' + e.message;
        consoleOutput.appendChild(errLine);
    }
});

// Actions exposed to Gesture Logic
window.EditorAPI = {
    insertCode: (text) => {
        const doc = editor.getDoc();
        const cursor = doc.getCursor();
        doc.replaceRange(text, cursor);
    },
    backspace: () => {
        const doc = editor.getDoc();
        const cursor = doc.getCursor();
        // Determine start position (one char back)
        if (cursor.ch > 0) {
            doc.replaceRange('', { line: cursor.line, ch: cursor.ch - 1 }, cursor);
        } else if (cursor.line > 0) {
            // Merge with previous line
            // Complex, simplifying to just separate line logic or ignoring for now
            // Simple backspace
            editor.execCommand("delCharBefore");
        }
    },
    enter: () => {
        editor.execCommand("newlineAndIndent");
    },
    format: () => {
        // Simple indentation logic
        const totalLines = editor.lineCount();
        editor.autoFormatRange({ line: 0, ch: 0 }, { line: totalLines });
    }
};
