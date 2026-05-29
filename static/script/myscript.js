// Fetch data from the /read endpoint and initialize the DataTable
fetch('/read')
    .then(response => response.json())
    .then(data => {
        // Populate the table body
        const tableBody = document.getElementById('products-table').querySelector('tbody');
        data.forEach(product => {
            const row = document.createElement('tr');
            row.innerHTML = `
 <td>${product.Catégorie}</td>
 <td>${product.Nom}</td>
 <td>${product.Prix}</td>
 <td>${product.Quantité_en_stock}</td>
 <td>${product.Date_ajout}</td>
 <td><button class="delete-btn" data-id="${product._id}">Delete</button></td>
 `;
            tableBody.appendChild(row);
        });

        // Add event listeners to delete buttons
        document.querySelectorAll('.delete-btn').forEach(button => {
            button.addEventListener('click', async (event) => {
                const productId = event.target.getAttribute('data-id');
                if (confirm('Are you sure you want to delete this product?')) {
                    try {
                        const response = await fetch(`/delete/${productId}`, {
                            method: 'DELETE',
                        });
                        if (response.ok) {
                            alert('Product deleted successfully');
                            // Remove the row from the table
                            event.target.closest('tr').remove();
                        } else {
                            const errorData = await response.json();
                            alert(`Error: ${errorData.detail}`);
                        }
                    } catch (error) {
                        console.error('Error deleting product:', error);
                        alert('An error occurred while deleting the product.');
                    }
                }
            });
        })
        // Initialize DataTable
        $('#products-table').DataTable({
            paging: true,
            searching: true,
            ordering: true,
            lengthMenu: [5, 10, 20],
            columnDefs: [
                {orderable: true, targets: [0, 1, 2]} // Allow sorting on all columns
            ]
        });
    })
    .catch(error => {
        console.error('Error fetching data:', error);
    });

async function submitForm() {
    const Nom = document.getElementById('Nom').value;
    const Prix = parseFloat(document.getElementById('Prix').value); // Convert to number
    const Catégorie = document.getElementById('Catégorie').value;
    const Quantité_en_stock = parseInt(document.getElementById('Quantité_en_stock').value);
    const Date_ajout = new Date().toISOString().slice(0, 19).replace('T', ' ');
    // Build the document object
    const documentData = {
        Nom,
        Prix,
        Catégorie,
        Quantité_en_stock,
        Date_ajout
    };
    try {
        const response = await fetch('/create', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(documentData),
        });
        const result = await response.json();
        document.getElementById('result').textContent = `Produit crée avec succès ID: ${result.id}`;
        alert("Produit crée avec succès");
        document.getElementById('result').classList.remove('text-danger');
        document.getElementById('result').classList.add('text-success');
        document.getElementById('document-form').reset();
    } catch (error) {
        document.getElementById('result').textContent = 'Error creating document. Please try again.';
        document.getElementById('result').classList.remove('text-success');
        document.getElementById('result').classList.add('text-danger');
    }
}
