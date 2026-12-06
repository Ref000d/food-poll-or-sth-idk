# this script is just me trying to figure a good value
# for the K-factor and Initial ELO 
# if you are here for the elo calculations and updates, see /utils/RatingCalc.js and /routes/votes.js


# Script yoinked from: https://www.tutorialspoint.com/article/plot-live-graphs-using-python-dash-and-plotly
import dash
from dash import dcc, html
from dash.dependencies import Output, Input
import plotly.graph_objs as go
import random
import math

# Initialize the Dash app
app = dash.Dash(__name__)

# Define the layout of the app
app.layout = html.Div([
    html.H2("Live Graph", style={'text-align': 'center'}),
    dcc.Graph(id="live-graph", animate=False),
    dcc.Interval(
        id="graph-update",
        interval=10,  # Update every 10ms
        n_intervals=0
    ),
])


def play_match(i: int, j: int):
    global true_rating
    global rating
    
    # K-Factor (tune this shit)
    K = 128

    p_a = 1 / (1 + 10**((true_rating[j] - true_rating[i]) / 400));
    a_wins = random.random() < p_a
    exp_a_win = 1 / (1 + 10**((rating[j] - rating[i]) / 400));

    if a_wins:
        a_rating = rating[i] + K*(1-exp_a_win)
        b_rating = rating[j] - K*(1-exp_a_win)
    else:
        a_rating = rating[i] - K*(exp_a_win)
        b_rating = rating[j] + K*(exp_a_win)

    return a_rating, b_rating


# Callback function to update the graph
@app.callback(
    Output("live-graph", "figure"), 
    [Input("graph-update", "n_intervals")]
)
def update_graph(k):
    # A single matchup
    for __ in range(1):
        i = random.randint(0,population-1)
        j = random.randint(0,population-1)
        while (i == j):
            j = random.randint(0,population-1)

        rating[i], rating[j] = play_match(i, j)

    # x_data = true_rating
    y_data = rating

    # Create the graph trace
    trace = go.Scatter(
        x=true_rating,
        y=y_data,
        mode="markers",
        name="Live Data",
        line={"color": "rgb(0, 255, 0)", "width": 3},
        marker={"color": "rgb(0, 255, 0)", "size": 8},
    )

    # Create the graph layout
    layout = go.Layout(
        title=f"Live Graph - Update #{k}",
        xaxis=dict(title="Time Points", range=[0, 2000]),
        yaxis=dict(title="Value", range=[-500, 2500]),
        showlegend=True,
        hovermode='closest'
    )

    return {"data": [trace], "layout": layout}

if __name__ == "__main__":
    # tune this shi too
    init_rating = 800

    population = 500
    true_rating = [random.randint(250,2000) for _ in range(population)]
    rating = [init_rating for _ in range(population)]
    
    n = 0
    
    app.run(debug=True, port=8051)

    print(f'Highest: {max(rating)}')
    print(f'Lowest: {min(rating)}')

