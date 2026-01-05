document.getElementById("compareForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  function filterByTeam(tests, teamName) {
    return tests.filter((test) =>
      test.toLowerCase().includes(`[#${teamName.toLowerCase()}]`)
    );
  }

  function sortByTeamName(tests) {
    return [...tests].sort((a, b) => {
      const teamA = a.match(/\[#(.*?)\]/)?.[1] || "";
      const teamB = b.match(/\[#(.*?)\]/)?.[1] || "";
      return teamA.localeCompare(teamB);
    });
  }

  const fileInput1 = document.getElementById("jsonFile1");
  const fileInput2 = document.getElementById("jsonFile2");
  const file1 = fileInput1.files[0];
  const file2 = fileInput2.files[0];
  const fileName1 = fileInput1.value.split("\\").pop().split("/").pop();
  const fileName2 = fileInput2.value.split("\\").pop().split("/").pop();
  
  const outputElem = document.getElementById("compareOutput");
  if (!file1 || !file2) {
    outputElem.textContent = "Please select both HTML files.";
    return;
  }
  try {
    // Read both HTML files as text
    const [html1, html2] = await Promise.all([file1.text(), file2.text()]);

    // Extract test names from html1
    const testNameRegex = /\([A-Z_\)\(]+\)\[[^\]]+\] - [^<\n]+/g;
    const testNames = html1.match(testNameRegex) || [];
    const html1TestNames = JSON.stringify(testNames, null, 2);

    // Extract test names from html2
    const testNames2 = html2.match(testNameRegex) || [];
    const html2TestNames = JSON.stringify(testNames2, null, 2);

    // Find common and unique test names
    const set1 = new Set(testNames);
    const set2 = new Set(testNames2);
    const common = testNames.filter((name) => set2.has(name));
    const commonSet = new Set(common);
    const uniqueToFile1 = testNames.filter(
      (name) => !set2.has(name) && !commonSet.has(name)
    );
    const uniqueToFile2 = testNames2.filter(
      (name) => !set1.has(name) && !commonSet.has(name)
    );

    const teamFilter = document.getElementById("teamFilter").value;
    console.log("Selected team:", teamFilter);
    let displayHtml = "";
    if (teamFilter) {
      const filteredCommon = filterByTeam(common, teamFilter);
      const filteredUnique1 = filterByTeam(uniqueToFile1, teamFilter);
      const filteredUnique2 = filterByTeam(uniqueToFile2, teamFilter);
      displayHtml += `<span class='compare-heading'>Common test names for team '${teamFilter}':</span><br><br><br>`;
      displayHtml +=
        filteredCommon.length > 0
          ? filteredCommon.join("<br><br>")
          : `No common test names found for team: ${teamFilter}`;
      displayHtml += `<br><br><span class='compare-heading'>Unique to ${fileName1} for team '${teamFilter}':</span><br><br><br>`;
      displayHtml +=
        filteredUnique1.length > 0 ? filteredUnique1.join("<br><br>") : `None`;
      displayHtml += `<br><br><span class='compare-heading'>Unique to ${fileName2} for team '${teamFilter}':</span><br><br><br>`;
      displayHtml +=
        filteredUnique2.length > 0 ? filteredUnique2.join("<br><br>") : `None`;
      outputElem.innerHTML = displayHtml;
      return;
    }
    const sortedCommon = sortByTeamName(common);
    const sortedUnique1 = sortByTeamName(uniqueToFile1);
    const sortedUnique2 = sortByTeamName(uniqueToFile2);
    displayHtml += `<span class='compare-heading'>Common test names:</span><br>`;
    displayHtml +=
      sortedCommon.length > 0 ? sortedCommon.join("<br><br>") : "None";
    displayHtml += `<br><br><span class='compare-heading'>Unique to ${fileName1}:</span><br>`;
    displayHtml +=
      sortedUnique1.length > 0 ? sortedUnique1.join("<br><br>") : "None";
    displayHtml += `<br><br><span class='compare-heading'>Unique to ${fileName2}:</span><br>`;
    displayHtml +=
      sortedUnique2.length > 0 ? sortedUnique2.join("<br><br>") : "None";
    outputElem.innerHTML = displayHtml;
  } catch (error) {
    outputElem.textContent = `Error reading files: ${error.message}`;
  }
});
